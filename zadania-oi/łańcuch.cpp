// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dozwolone ruchy to dokladnie przejscia miedzy sasiednimi liczbami w kodzie Graya, wiec stany lancucha leza na jednej linii.
// 2. Liczba ruchow do stanu 00...0 to numer stanu w kodzie Graya.
// 3. Bity numeru liczymy od ogniwa n: kazdy bit to xor poprzedniego bitu i stanu ogniwa.
// 4. Numer ma do 1000 bitow, wiec trzymamy go jako tablice cyfr: mnozenie przez 2 i dodanie bitu.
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
    vector<int> o(n);
    for(int &x : o) cin >> x;
    vector<int> c = {0}; // cyfry wyniku od najmlodszej
    int bit = 0;
    for(int i = n - 1; i >= 0; i--){
        bit ^= o[i];
        int r = bit;
        for(int &x : c){
            r += 2 * x;
            x = r % 10;
            r /= 10;
        }
        if(r) c.pb(r);
    }
    for(int i = c.size() - 1; i >= 0; i--) cout << c[i];
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
