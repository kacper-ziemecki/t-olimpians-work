// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla palindromow a i b slowo ab czytane od tylu to ba. Jest wiec palindromem dokladnie wtedy, gdy ab = ba.
// 2. Dwa slowa sa przemienne tylko wtedy, gdy sa potegami tego samego slowa, czyli maja ten sam pierwiastek pierwotny.
// 3. Pierwiastek wyznacza KMP: gdy najkrotszy okres dzieli dlugosc slowa, to jest nim prefiks tej dlugosci, a w przeciwnym razie cale slowo.
// 4. Grupujemy slowa po pierwiastku. Grupa x slow daje x^2 uporzadkowanych par.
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
    unordered_map<string, long long> ile;
    while(n--){
        int l;
        string s;
        cin >> l >> s;
        l = s.size();
        vector<int> p(l + 1);
        for(int i = 1, k = 0; i < l; i++){
            while(k && s[k] != s[i]) k = p[k];
            if(s[k] == s[i]) k++;
            p[i + 1] = k;
        }
        int okres = l - p[l];
        if(l % okres == 0) s.resize(okres);
        ile[s]++;
    }
    long long wyn = 0;
    for(auto &[s, x] : ile) wyn += x * x;
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
