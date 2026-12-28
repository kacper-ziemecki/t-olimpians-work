// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Okres Q napisu A to dokladnie A bez swojego prefikso-sufiksu. Najdluzszy okres odpowiada najkrotszemu niepustemu prefikso-sufiksowi.
// 2. Najdluzsze prefikso-sufiksy p[i] liczymy algorytmem KMP.
// 3. Najkrotszy niepusty prefikso-sufiks prefiksu i jest taki sam jak dla prefiksu p[i], a gdy tamten go nie ma, to jest nim samo p[i].
// 4. Wynik to suma i - naj[i] po prefiksach, ktore maja niepusty prefikso-sufiks.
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

int p[1000005], naj[1000005];

void solve(){
    int n;
    string s;
    cin >> n >> s;
    s = ' ' + s;
    long long wyn = 0;
    for(int i = 2; i <= n; i++){
        int k = p[i - 1];
        while(k && s[k + 1] != s[i]) k = p[k];
        p[i] = k + (s[k + 1] == s[i]);
        naj[i] = naj[p[i]] ? naj[p[i]] : p[i];
        if(naj[i]) wyn += i - naj[i];
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
