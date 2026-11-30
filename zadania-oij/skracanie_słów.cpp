// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Skracanie słów (skr) - XIX OIJ, II etap

    Obserwacje:
    1. Prefiks słowa w nie jest prefiksem innego słowa v <=> jest dłuższy niż LCP(w, v)
       (najdłuższy wspólny prefiks). Najkrótszy dobry skrót ma więc długość
       1 + max LCP(w, v) po wszystkich v != w. Nie przekracza |w|, bo żadne słowo nie jest
       prefiksem innego.
    2. Skróty różnych słów też się nie "gryzą": gdyby skrót w był prefiksem skrótu v, to byłby
       prefiksem v. Słowa skracamy więc niezależnie.
    3. Po posortowaniu słów największe LCP danego słowa jest z jednym z jego sąsiadów.
    Złożoność: O(L log N), L - łączna długość słów.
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
    cin >> n;
    vector<string> s(n);
    for(auto &x : s) cin >> x;
    vector<int> id(n);
    iota(id.begin(), id.end(), 0);
    sort(id.begin(), id.end(), [&](int a, int b){ return s[a] < s[b]; });

    vector<int> dl(n, 1); // długość skrótu: 1 + największe LCP z sąsiadem  (obs. 1, 3)
    for(int k = 0; k + 1 < n; k++){
        const string &a = s[id[k]], &b = s[id[k + 1]];
        int l = 0;
        while(l < (int)a.size() && l < (int)b.size() && a[l] == b[l]) l++;
        dl[id[k]] = max(dl[id[k]], l + 1);
        dl[id[k + 1]] = max(dl[id[k + 1]], l + 1);
    }
    for(int i = 0; i < n; i++) cout << s[i].substr(0, dl[i]) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
