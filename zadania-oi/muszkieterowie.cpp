// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. spot[i][j] = osoby i oraz j moga stanac obok siebie, czyli wszyscy miedzy nimi moga wczesniej odpasc.
// 2. Sasiedzi sa obok siebie od razu. Inaczej wybieramy k, ktory odpada ostatni: musi spotkac i oraz j i przegrac z jednym z nich.
// 3. Okrag rozcinamy, powtarzajac osoby dwa razy.
// 4. Osoba i moze wygrac, gdy moze spotkac sama siebie po pelnym okrazeniu: spot[i][i + n]. Calosc dziala w O(n^3).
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

bool spot[205][205];

void solve(){
    int n;
    cin >> n;
    vector<string> a(n);
    for(auto &s : a) cin >> s;
    for(int i = 0; i + 1 < 2 * n; i++) spot[i][i + 1] = 1;
    for(int d = 2; d <= n; d++) for(int i = 0; i + d < 2 * n; i++){
        int j = i + d;
        for(int k = i + 1; k < j && !spot[i][j]; k++)
            if(spot[i][k] && spot[k][j] && (a[i % n][k % n] == '1' || a[j % n][k % n] == '1')) spot[i][j] = 1;
    }
    vector<int> wyn;
    for(int i = 0; i < n; i++) if(spot[i][i + n]) wyn.pb(i + 1);
    cout << wyn.size() << endl;
    for(int x : wyn) cout << x << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
