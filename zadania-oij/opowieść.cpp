// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Opowieść (opowiesc) - VIII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Zdanie jest sprzeczne, gdy wcześniej wystąpiła ta sama litera o przeciwnej wielkości.
    2. Wystarczy pamiętać, które znaki już się pojawiły, i dla każdego znaku sprawdzić,
       czy był jego odpowiednik o innej wielkości.
    Złożoność: O(N).
*/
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
    string s;
    cin >> n >> s;
    bool byla[256] = {};
    int wynik = 0;
    for(char c : s){
        char przeciwna = islower(c) ? toupper(c) : tolower(c);
        if(byla[(unsigned char)przeciwna]) wynik++;
        byla[(unsigned char)c] = true;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
