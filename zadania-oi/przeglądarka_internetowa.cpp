// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Po ENTER pole jest puste, wiec kazda wizyta zaczyna sie od korzenia trie. Do celu t dochodzimy albo piszac t (|t|), albo TAB do poprzedniej strony p, cofajac sie do lcp i dopisujac reszte (1 + |p| + |t| - 2*lcp).
// 2. Wynik = suma |s| + n - suma oszczednosci, gdzie oszczednosc przejscia p -> t to max(0, 2*lcp - |p| - 1).
// 3. Strony z jednego poddrzewa trie odwiedzamy kolejno (DFS). Pozostale sztuczki z TAB nic nie daja, co sprawdzil brute force.
// 4. Dla bloku poddrzewa v liczy sie na zewnatrz tylko glebokosc ostatniej strony. A[v] = max oszczednosci wewnatrz, B[v] = max (oszczednosci - glebokosc ostatniej strony).
// 5. W wezle v o glebokosci d blok X, ktory nie jest ostatni, daje phi = max(A_X, B_X + 2d - 1). Ostatni blok wybieramy tak, by zmaksymalizowac A albo B. Wlasna strona v to blok (0, -d).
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

typedef long long ll;

const int MX = 1000005;
int ch[MX][26], dep[MX], pg[MX], lastA[MX], lastB[MX];
ll A[MX], B[MX];

void solve(){
    int n;
    cin >> n;
    vector<string> s(n);
    memset(pg, -1, sizeof pg);
    int N = 1;
    for(int i = 0; i < n; i++){
        cin >> s[i];
        int v = 0;
        for(char c : s[i]){
            int &u = ch[v][c - 'a'];
            if(!u){ u = N; dep[N] = dep[v] + 1; N++; }
            v = u;
        }
        pg[v] = i;
    }
    // dzieci maja wiekszy numer niz rodzic -> DP od konca
    for(int v = N - 1; v >= 0; v--){
        ll d = dep[v], sum = 0, bA = LLONG_MIN, bB = LLONG_MIN;
        auto blok = [&](ll a, ll b, int id){
            ll phi = max(a, b + 2 * d - 1);
            sum += phi;
            if(a - phi > bA){ bA = a - phi; lastA[v] = id; }
            if(b - phi > bB){ bB = b - phi; lastB[v] = id; }
        };
        for(int c = 0; c < 26; c++) if(ch[v][c]) blok(A[ch[v][c]], B[ch[v][c]], ch[v][c]);
        if(pg[v] >= 0) blok(0, -d, -1); // -1 = wlasna strona wezla
        A[v] = sum + bA; B[v] = sum + bB;
    }
    // odtworzenie kolejnosci: x >= 0 -> (wezel, tryb) = (x/2, x%2), x < 0 -> strona -x-1
    vector<int> ord, st = {0};
    while(!st.empty()){
        int x = st.back(); st.pop_back();
        if(x < 0){ ord.pb(-x - 1); continue; }
        int v = x / 2, m = x % 2, last = m ? lastB[v] : lastA[v];
        ll d = dep[v];
        auto wrzuc = [&](int id, int mode){
            if(id == -1) st.pb(-pg[v] - 1);
            else st.pb(id * 2 + mode);
        };
        wrzuc(last, m); // ostatni blok wrzucony pierwszy -> obsluzony na koncu
        if(pg[v] >= 0 && last != -1) wrzuc(-1, 0);
        for(int c = 0; c < 26; c++){
            int u = ch[v][c];
            if(u && u != last) wrzuc(u, B[u] + 2 * d - 1 > A[u]);
        }
    }
    string out;
    for(int i = 0; i < n; i++){
        const string &t = s[ord[i]];
        if(i == 0) out += t;
        else {
            const string &p = s[ord[i - 1]];
            int L = 0;
            while(L < (int)p.size() && L < (int)t.size() && p[L] == t[L]) L++;
            if(1 + (int)p.size() - L + (int)t.size() - L < (int)t.size()){
                out += 'T';
                out.append(p.size() - L, 'B');
                out.append(t, L, string::npos);
            } else out += t;
        }
        out += 'E';
    }
    cout << out.size() << endl << out << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
