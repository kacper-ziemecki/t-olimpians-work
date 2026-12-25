// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla n = 1 wystarcza jedna litera, dla n = 2 i n = 3 dwie (ab, aba), a dla n >= 4 potrzebne sa trzy.
// 2. Ciag Thuego-Morse'a t[i] = parzystosc liczby jedynek w zapisie binarnym i nie zawiera trzech nakladajacych sie powtorzen (postaci xyxyx).
// 3. Dlatego ciag roznic t[i+1] - t[i] o wartosciach -1, 0, 1 nie zawiera zadnego zajakniecia. Wypisujemy go literami a, b, c.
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
    if(n <= 3){
        cout << (n == 1 ? 1 : 2) << endl << string("aba").substr(0, n) << endl;
        return;
    }
    string s(n, 'a');
    for(int i = 0; i < n; i++) s[i] = 'b' + __builtin_parity(i + 1) - __builtin_parity(i);
    cout << 3 << endl << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
