// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Minusy (min) - XIV OIJ, I etap (tura ukryta)

    Obserwacje:
    1. Operacja nigdy nie usuwa plusa, więc minusy z różnych bloków nie mogą się zetknąć.
       Blok k minusów daje co najwyżej floor(k / 2) plusów, a cały zamienia się na plusy tylko dla parzystego k.
    2. Szukany ciąg plusów to: (parzysty kawałek z końca bloku minusów) + bloki plusów przedzielone
       PARZYSTYMI blokami minusów + (parzysty kawałek z początku kolejnego bloku minusów).
    3. Idziemy po blokach i trzymamy ext - najlepszą długość ciągu plusów kończącego się na końcu
       bieżącego bloku, który da się przedłużać w prawo:
       - blok plusów długości p: ext += p,
       - blok minusów długości k: kandydat ext + floor(k / 2) (ciąg kończy się w tym bloku);
         dla parzystego k: ext += k / 2, dla nieparzystego: ext = floor(k / 2) (nowy start).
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
    string s;
    cin >> s;
    int n = s.size();
    long long ext = 0, ans = 0;
    for(int i = 0; i < n; ){
        int j = i;
        while(j < n && s[j] == s[i]) j++;
        long long k = j - i; // długość bloku
        if(s[i] == '+') ext += k;
        else{
            ans = max(ans, ext + k / 2);
            ext = (k % 2 == 0) ? ext + k / 2 : k / 2;
        }
        ans = max(ans, ext);
        i = j;
    }
    cout << ans << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
