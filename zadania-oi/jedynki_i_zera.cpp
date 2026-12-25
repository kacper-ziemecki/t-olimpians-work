// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Liczy sie tylko reszta z dzielenia przez n - mamy najwyzej n stanow.
// 2. Dopisanie cyfry c zmienia reszte r na (10r + c) mod n. BFS od liczby 1 znajduje najkrotsza liczbe o reszcie 0.
// 3. Dla kazdej odwiedzonej reszty pamietamy poprzednia reszte i dopisana cyfre, aby odtworzyc liczbe.
// 4. BFS daje najmniejsza liczbe cyfr, wiec jesli jest ich ponad 100, to odpowiedzia jest BRAK.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

// najmniejsza dodatnia wielokrotnosc n zlozona z cyfr 0 i 1
string licz(int n){
    vector<int> skad(n, -2), kol; // skad = poprzednia reszta (-2 = nieodwiedzona)
    string cyfra(n, '1');         // cyfra dopisana przy wejsciu do reszty
    kol.pb(1 % n);
    skad[1 % n] = -1;
    for(int i = 0; i < (int)kol.size() && skad[0] == -2; i++)
        for(int c = 0; c < 2; c++){
            int r = (kol[i] * 10 + c) % n;
            if(skad[r] == -2){
                skad[r] = kol[i];
                cyfra[r] = char('0' + c);
                kol.pb(r);
            }
        }
    if(skad[0] == -2) return "BRAK";
    string s;
    for(int r = 0; r != -1; r = skad[r]) s += cyfra[r]; // odtwarzanie od konca
    reverse(s.begin(), s.end());
    return s;
}

void solve(){
    int k, n;
    cin >> k;
    while(k--){
        cin >> n;
        string s = licz(n);
        cout << (s.size() > 100 ? "BRAK" : s) << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
