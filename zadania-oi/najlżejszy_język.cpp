// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Jezyk bezprefiksowy to liscie drzewa slow. Ustalmy liczbe wezlow wewnetrznych m.
// 2. Oplaca sie, zeby wezlami wewnetrznymi bylo m najlzejszych slow (zamiana na lzejsze nie pogarsza wyniku).
// 3. Slowami jezyka zostaje wtedy n najlzejszych dzieci tych wezlow.
// 4. Zwiekszamy m o 1: zabieramy najlzejsze slowo z brzegu i dokladamy jego k przedluzen. Wystarczy m < n.
// 5. Trzymamy osobno n najlzejszych slow brzegu razem z ich suma i osobno reszte. Wynik to najmniejsza suma.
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
    int n, k;
    cin >> n >> k;
    vector<int> w(k);
    for(int &x : w) cin >> x;

    multiset<int> naj;                                      // n najlzejszych slow brzegu
    priority_queue<int, vector<int>, greater<int>> reszta;  // pozostale
    long long suma = 0, wyn = LLONG_MAX;
    naj.insert(0); // na poczatku jest tylko slowo puste
    for(int m = 1; m < n; m++){
        int v = *naj.begin(); // staje sie wezlem wewnetrznym
        naj.erase(naj.begin());
        suma -= v;
        for(int x : w) reszta.push(v + x);
        // dopelniamy do n slow, a potem wymieniamy ciezsze na lzejsze
        while(!reszta.empty() && ((int)naj.size() < n || reszta.top() < *naj.rbegin())){
            int x = reszta.top();
            reszta.pop();
            naj.insert(x);
            suma += x;
            if((int)naj.size() > n){
                auto it = prev(naj.end());
                suma -= *it;
                reszta.push(*it);
                naj.erase(it);
            }
        }
        if((int)naj.size() == n) wyn = min(wyn, suma);
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
