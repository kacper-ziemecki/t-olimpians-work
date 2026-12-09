// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Korale (korale) - X OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Naszyjnik jest zamknięty, więc sąsiadami są też koraliki pierwszy i ostatni
       (dlatego "abcba" nie jest różnorodny).
    2. Sprawdzamy pary (i, i+1 mod n); pojedynczy koralik nie ma pary, więc dla n = 1 odpowiedź to TAK.
    Złożoność: O(n).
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
    bool ok = true;
    if(n > 1)
        for(int i = 0; i < n; i++)
            if(s[i] == s[(i + 1) % n]) ok = false;
    cout << (ok ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
