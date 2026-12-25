// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pelne nawiasowanie to drzewo binarne. Niech d[i] to liczba skretow w prawo na drodze do zmiennej x_i. Zmienna ma znak minus, gdy d[i] jest nieparzyste.
// 2. Drzewa odpowiadaja dokladnie ciagom: d[1] = 0, a dalej 1 <= d[i+1] <= d[i] + 1.
// 3. Liczymy ciagi o zadanych parzystosciach: f[d] dla nastepnej zmiennej to suma f[e] po e >= d-1. Sumy od konca daja O(n^2).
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

const int MOD = 1e9;

void solve(){
    int n;
    cin >> n;
    vector<int> f(n + 2), nf(n + 2);
    f[0] = 1;
    for(int i = 1; i < n; i++){
        char c;
        cin >> c;
        int suma = 0, par = c == '-'; // wymagana parzystosc d
        for(int d = i; d >= 1; d--){
            suma += f[d - 1];
            if(suma >= MOD) suma -= MOD;
            nf[d] = d % 2 == par ? suma : 0;
        }
        nf[0] = 0;
        swap(f, nf);
    }
    long long wynik = 0;
    for(int x : f) wynik += x;
    cout << wynik % MOD << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
