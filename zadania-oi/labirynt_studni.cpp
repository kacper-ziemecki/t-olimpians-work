// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dwie komnaty mozna skleic, gdy maja ten sam kolor i ich studnie prowadza do sklejonych komnat.
// 2. Studnie prowadza tylko do wiekszych numerow, wiec idziemy od konca i kazdej komnacie dajemy numer klasy.
// 3. Klase wyznacza czworka (kolor, klasa 1, klasa 2, klasa 3). Wynik to liczba roznych klas razem ze smocza jama.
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

void solve(){
    int n;
    cin >> n;
    vector<char> kol(n + 1);
    vector<array<int, 3>> st(n + 1);
    for(int i = 1; i < n; i++) cin >> kol[i] >> st[i][0] >> st[i][1] >> st[i][2];
    map<array<int, 4>, int> klasy;
    vector<int> kl(n + 1); // smocza jama ma klase 0
    for(int i = n - 1; i >= 1; i--){
        array<int, 4> a = {kol[i], kl[st[i][0]], kl[st[i][1]], kl[st[i][2]]};
        kl[i] = klasy.insert({a, klasy.size() + 1}).first->second;
    }
    cout << klasy.size() + 1 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
